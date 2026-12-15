---
title: Why Odoo Never Merges a Pull Request Directly
summary: Inside the merge bot that tests approved pull requests together on a throwaway branch, and only then moves the real one
date: 2026-12-15
category: Developer infrastructure
tags: [ci, git, merge-queue, github, odoo]
---
# Why Odoo Never Merges a Pull Request Directly

On most GitHub projects, merging is a button. Once the pull request is approved and its checks are green, someone clicks *Merge* and the change lands. On Odoo's repositories nobody clicks that button. A reviewer leaves a comment that says `robodoo r+`, and a bot takes it from there. Some time later, the branch moves and the pull request closes itself.

That bot is the merge bot, a module called `runbot_merge` in Odoo's public [runbot repository](https://github.com/odoo/runbot). In this essay we take it apart: why it exists, how it decides what to merge, how it finds the bad change when a merge fails, and the awkward problem of moving two Git repositories forward at the same moment.

All code excerpts come from the runbot repository's `19.0` branch at commit [`e6d512c`](https://github.com/odoo/runbot/tree/e6d512c5d6f43201d42851fbcc41ecf123135ec0) (LGPL-3), trimmed where marked with `...`.

## Green plus green can be red

Here's the problem in one example. Branch `17.0` has a method called `_compute_amount`. Two developers open pull requests on the same morning.

- **PR A** renames `_compute_amount` to `_compute_total` and updates every caller it can find.
- **PR B** adds a new feature that calls `_compute_amount`.

CI runs on each pull request, against `17.0` as it is that morning. Both pass. Both get approved. Both get merged. `17.0` is now broken, because PR B calls a method that PR A removed. Git saw no conflict, since the two changes touched different lines. No test ever ran on the combination.

![Two pull requests each pass CI against 17.0, but merging both breaks 17.0](/blogs/why-odoo-never-merges-directly/01-green-plus-green.png)
*Each pull request was tested against the branch as it was, not as it would be after the other one landed.*

The usual fixes are partial. You can require every pull request to be rebased on the latest branch before merging, which is what GitHub's "require branches to be up to date" setting does. On a busy branch, that turns into a race: rebase, wait for CI, discover someone else merged first, rebase again.

The rule Odoo's bot follows is older and simpler, and Graydon Hoare named it the [*not rocket science rule*](https://graydon2.dreamwidth.org/1597.html): **automatically maintain a repository of code that always passes all the tests.** The main branch only ever moves to a commit that CI has already tested as a whole. Rust's bors bot made it popular. Odoo's merge bot is its own implementation of the same idea, with a few extra problems to solve.

## The vocabulary

Four records carry the whole design. Odoo calls a database table a *model*, so these are models in the merge bot's code.

**Pull request** (`runbot_merge.pull_requests`). The merge bot keeps its own copy of every pull request, updated from GitHub webhooks. Its `state` is never set directly. It's computed from a few facts, and the interesting part is just two bits:

```python
states = ("opened", "approved", "validated", "ready")
pr.state = states[bool(pr.reviewed_by) | ((pr.status == "success") << 1)]
```

[pull_requests.py#L1267-L1268](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py#L1267-L1268)

Bit 0 is "a reviewer approved it", bit 1 is "its required CI checks are green". Neither gives `opened`, approval alone gives `approved`, green CI alone gives `validated`, and both give `ready`. Before that line, `closed`, `merged`, `error` and a "skip the checks" override take precedence. A new push to the pull request clears the approval, so the bits are always about the current code.

**Batch** (`runbot_merge.batch`). A batch groups pull requests that have to land together:

```python
class Batch(models.Model):
    """ A batch is a "horizontal" grouping of *codependent* PRs: PRs with
    the same label & target but for different repositories. These are
    assumed to be part of the same "change" smeared over multiple
    repositories e.g. change an API in repo1, this breaks use of that API
    in repo2 which now needs to be updated.
    """
```

[batch.py#L42-L48](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/batch.py#L42-L48)

This matters at Odoo because the product lives in two repositories. Community (`odoo/odoo`) is open source. Enterprise (`odoo/enterprise`) is a private repository whose modules build on Community. A change to a Community API often needs a matching change in Enterprise. If a developer pushes both from branches with the same name, say `odoo-dev:17.0-fix-tax-round`, GitHub gives the two pull requests the same *label*, and the merge bot puts them in one batch. The batch, not the pull request, is the unit that gets merged.

**Staging** (`runbot_merge.stagings`). One attempt to merge a set of batches into a target branch. Its states are `pending`, `success`, `failure`, `cancelled` and `ff_failed`, the last one meaning the merge was correct but moving the branch failed. We'll get to that one.

**Split** (`runbot_merge.split`). Half of a failed staging, waiting to be tried again.

## How a staging works

The bot runs one loop per target branch. Here's the whole thing before we look at each step.

![The merge bot stages up to eight ready batches, waits for CI on the staging branches, and fast-forwards 17.0 if they are green](/blogs/why-odoo-never-merges-directly/02-staging-loop.png)
*The real branch only moves to a commit that CI has already tested.*

### Step 1: pick what to stage

There is at most one active staging per target branch. If `17.0` already has one, nothing happens. Otherwise, the bot asks the database for ready batches:

```python
env['runbot_merge.batch'].search([
    ('target', '=', for_branch.id),
    ('blocked', '=', False),
    ('priority', '=', 'alone') if alone else (1, '=', 1),
    ('id', 'not in', split_ids),
], order="priority DESC, write_date ASC, id ASC")
```

[stagings_create.py#L221-L227](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/stagings_create.py#L221-L227)

`blocked` is a computed text field. It holds the reason a batch can't be staged yet (a pull request still in draft, unreviewed, waiting for CI, or in error), and it's empty when the batch is good to go. The ordering is priority first, then oldest first. Priority has three levels. `default` is normal. `priority` jumps the queue but still shares the staging. `alone` means "stage only urgent batches": if any `alone` batch exists, everything else waits.

Pending splits from an earlier failure also compete for the slot. With the default project setting, splits win over new ready batches, so the bot finishes diagnosing a failure before it starts on new work.

### Step 2: build the future branch

For each picked batch, the bot merges its pull requests onto the current `17.0`, one batch after another, until it has staged `batch_limit` batches. The default limit is 8.

It does this with Git plumbing (`git merge-tree` and `git commit-tree`) in a cached bare clone of each repository, with no checked-out working directory. A pull request can use one of four merge methods (`rebase-ff`, `rebase-merge`, `merge` or `squash`), and the bot's rebase is its own implementation on top of those plumbing commands. Each batch is staged all-or-nothing: if one of its pull requests fails to merge, the batch is dropped from this staging as a whole.

What happens on a conflict is a small but thoughtful detail:

```python
except exceptions.MergeError as e:
    pr = e.args[0]
    ...
    if not staged or isinstance(e, exceptions.Unmergeable):
        ...
        pr.error = True
```

[stagings_create.py#L281-L295](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/stagings_create.py#L281-L295)

If the *first* batch doesn't merge cleanly onto `17.0`, the pull request really is broken against the branch, and it's put in error. If a *later* batch conflicts, it might only conflict with a batch staged ahead of it in this attempt. It isn't the pull request's fault, so the bot skips it silently. The pull request stays ready for the next staging.

Before staging a pull request, the bot also fetches it again from GitHub. If its head commit or description differs from what the reviewer approved, the bot revokes the approval and posts the difference. Nobody can sneak a change in between `r+` and the merge.

### Step 3: push and let CI test it

The result is one commit per repository. The bot force-pushes each one to a throwaway branch called `staging.17.0`:

```python
it.repo.stdout(False).check(True).push(
    '-f',
    git.source_url(repo),
    f'{it.head}:refs/heads/staging.{branch.name}',
)
```

[stagings_create.py#L189-L193](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/stagings_create.py#L189-L193)

Runbot, Odoo's CI, sees the new `staging.17.0` branches like any other branches, builds them and reports GitHub commit statuses. The merge bot receives those statuses through webhooks. A staging is green when every required check is green on every repository's staging head. The default required checks are `legal/cla` (the contributor agreement) and `ci/runbot`, configurable per repository.

### The uniquifier commit

There's one edge case here I like a lot. Suppose this staging contains only Community pull requests. Enterprise has nothing to merge, so its staging commit would be exactly the current `17.0` commit. That commit has already been built, and CI might simply reuse the old result, or show the status of another build. The Enterprise side of this staging would never really be tested together with the new Community code.

So the bot invents a commit:

```python
uniquifier = base64.b64encode(os.urandom(12)).decode('ascii')
dummy_head = it.repo.with_config(check=True).commit_tree(
    tree=f'{it.head}^{{tree}}',
    parents=[it.head],
    author=(project.github_name, project.github_email),
    message=f'''\
force rebuild

uniquifier: {uniquifier}
For-Commit-Id: {it.head}
''',
).stdout.strip()
```

[stagings_create.py#L121-L135](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/stagings_create.py#L121-L135)

It reuses the exact same file tree with a random message, so the commit id is new but the code is identical. The staging stores two lists: `heads`, the commits CI tests (including this dummy), and `commits`, the commits the branch will actually move to (the real `17.0` head). The dummy commit is tested and then thrown away. It never reaches `17.0`.

## When the staging fails

A red staging of eight batches tells you that *something* in it is broken. It doesn't tell you what. The bot's answer is bisection:

```python
def try_splitting(self):
    batches = len(self.batch_ids)
    if batches > 1:
        midpoint = batches // 2
        h, t = self.batch_ids[:midpoint], self.batch_ids[midpoint:]
        # NB: batches remain attached to their original staging
        sh, st = self.env['runbot_merge.split'].create([...])
        ...
        self.write({
            'active': False,
            'state': 'failure',
            ...
            'likely_false_positive': not self.parent_id,
        })
        return True
```

[pull_requests.py#L2307-L2330](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py#L2307-L2330)

The failed staging becomes two splits, and each half gets staged on its own. A green half merges straight away, so the bisection makes progress while it searches. A red half splits again. When a staging with a single batch fails, the bot finally knows the culprit. It looks for the repository whose required check failed and puts that repository's pull request in error, with a comment linking to the failing build.

Here's a worked example. Eight batches are staged, and batch 6 contains the bug:

![A staging of eight batches fails because of batch 6; the merge bot splits it in halves until only batch 6 is left](/blogs/why-odoo-never-merges-directly/03-bisection.png)
*Seven stagings in total. Batches 1–4, 7–8 and 5 merge along the way; batch 6 is blamed.*

1. **S1** with batches 1–8 is red. It splits into 1–4 and 5–8.
2. **S2** with 1–4 is green and merges.
3. **S3** with 5–8 is red. It splits into 5–6 and 7–8.
4. **S4** with 5–6 is red. It splits into 5 and 6.
5. **S5** with 7–8 is green and merges.
6. **S6** with 5 is green and merges.
7. **S7** with 6 is red, and batch 6's pull request goes into error.

Splits are picked oldest first, which is why 7–8 runs before 5. In general, one bad batch among *n* costs about 2·log₂(*n*) extra CI runs, and every one of them runs one after the other, since a branch has only one staging at a time.

Two more details from the same code. A staging that times out is treated like a failure: by default it gets 60 minutes from creation, and the deadline moves forward every time a check reports itself as still pending, so slow but alive CI isn't killed. And the `likely_false_positive` flag is set when the very first staging splits. If every half then turns green, nothing was really broken, and the first failure was probably a flaky test.

## Landing in two repositories at once

The staging is green. Now `17.0` has to move, in both `odoo/odoo` and `odoo/enterprise`, to the tested commits. Git has no transaction across two repositories, and GitHub doesn't offer one either. Here's how the bot's author describes the risk:

```python
def _safety_dance(self, gh, staging_commits: StagingCommits):
    """ Reverting updates doesn't work if the branches are protected
    (because a revert is basically a force push). So we can update
    REPO_A, then fail to update REPO_B for some reason, and we're hosed.
    ...
```

[pull_requests.py#L2447-L2450](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py#L2447-L2450)

The fix is a two-phase approach that narrows the dangerous window without closing it:

![Before landing, the merge bot fast-forwards throwaway tmp.17.0 branches as a dry run, then fast-forwards 17.0 repository by repository](/blogs/why-odoo-never-merges-directly/04-safety-dance.png)
*A dry run on throwaway branches, then the real update with retries for every repository after the first.*

1. **Dry run.** In every repository, force-set a throwaway branch `tmp.17.0` to the current `17.0`, then try to fast-forward it to the staging commit. If someone pushed directly to `17.0` during the staging, the fast-forward fails here, on a branch nobody cares about.
2. **Real run.** Fast-forward `17.0` in each repository, in order:

```python
for i, c in enumerate(staging_commits):
    for pause in [0.1, 0.3, 0.5, 0.9, 0]: # last one must be 0/falsy of we lose the exception
        try:
            gh[c.repository_id.name].fast_forward(
                self.target.name,
                c.commit_id.sha
            )
        except exceptions.FastForwardError:
            if i and pause:
                time.sleep(pause)
                continue
            raise
        else:
            break
```

[pull_requests.py#L2474-L2488](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py#L2474-L2488)

Look at the `if i and pause` condition. The first repository (`i == 0`) gets one attempt and no retry. If it fails, nothing has moved yet, so it's safe to give up and treat the staging as failed. Every repository after the first gets four retries with short pauses, because by then the first one has already moved and giving up would leave the two repositories out of step.

If the retries run out anyway, the staging ends in `ff_failed`. Nothing is rolled back, since protected branches can't be force-pushed. The code comment in between is honest about it: *"there is still a race condition here, but it's way lower than 'the entire staging duration'…"*

Once the branches have moved, the bot marks the batches merged, and queues the GitHub side effects (closing the pull requests, recording a deployment) in an outbox table that is retried until it succeeds. The database change and the GitHub calls aren't one transaction either, so the outbox makes sure a GitHub hiccup can't lose the "this pull request is merged" signal.

## Cancelling a staging

A staging is cancelled when something it was built from changes. That includes a new push to a staged pull request, an `r-` that withdraws approval, closing it, or changing its target branch. Reviewers can also cancel deliberately. The `NOW` command is shorthand for three commands at once:

```python
if token.startswith("NOW!"):
    yield Priority.ALONE
elif token == "NOW":
    yield Priority.PRIORITY
...
yield SkipChecks()
yield CancelStaging()
```

[commands.py#L266-L274](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/commands.py#L266-L274)

`NOW` raises priority, skips waiting for the pull request's own CI, and cancels the current staging so the next one starts immediately. `NOW!` does the same with `alone` priority. A high-priority pull request never cancels a running staging by itself. Only the explicit cancel does.

One race is worth mentioning. What if someone closes a pull request at the exact moment the bot is merging it? The merge locks the pull request rows with `SELECT ... FOR UPDATE`. The close handler tries to lock the same row with `FOR UPDATE SKIP LOCKED`, and if it gets nothing back, it assumes the pull request is being merged and tells the user so, instead of waiting or fighting over the row.

## Tradeoffs

### Strengths

- **The target branch stays green.** It only ever points at commits that CI tested as a whole. The exceptions are explicit: a reviewer's skip-checks command, and the small fast-forward window above.
- **Changes across two repositories land together.** The batch makes a Community change and its Enterprise counterpart one unit, tested and merged at the same time.
- **Batching spreads the cost of CI.** One green staging of eight batches merges eight changes for one CI run.
- **Failures don't need a human to triage.** Bisection finds the culprit and merges the innocent batches on the way.

### Weaknesses

- **Throughput per branch is bounded.** One staging at a time means at most `batch_limit` batches per CI run. As an assumption for the arithmetic: with a 45-minute CI run and the default limit of 8, a branch merges at most about 10 batches an hour, and only if every staging is green.
- **One bad change slows everyone down.** In the example above, seven sequential CI runs went by before batch 6 was identified. Six batches that were fine waited behind it.
- **Flaky tests are expensive.** A random failure looks like a real one and starts a bisection. The `likely_false_positive` flag helps people notice afterwards, but the CI time is already spent.
- **The cross-repository update isn't atomic.** `ff_failed` exists because it can't be.

### What other systems do

[GitHub's merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue) follows the same rule for one repository and can build several queue entries in parallel, each one including the changes ahead of it. [Zuul](https://zuul-ci.org/docs/zuul/latest/gating.html), used by OpenStack, does speculative gating across many repositories: it tests each change assuming the ones ahead of it will merge, and restarts the ones behind when a change fails. Both buy throughput with more parallel CI. Odoo's merge bot keeps one staging per branch, which is simpler to reason about and cheaper in CI machines, at the cost of latency when things go wrong.

If your project has one repository and a handful of merges a day, "require up-to-date branches" is probably enough. The staging approach starts paying for itself when merges queue up, when changes span repositories, and when a broken main branch blocks many people at once.

## What to take away

Testing every pull request is not the same as testing the branch. Test the exact commit the branch will move to, then move it there with a fast-forward. Batch to amortize CI, bisect to find the culprit, and when two systems have to change together without a shared transaction, shrink the dangerous window and record the state you end up in.

Next in the series: what happens after the merge, when the forward-port bot carries the same fix into every newer version of Odoo.

## References

- [`runbot_merge/models/stagings_create.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/stagings_create.py): picking batches, building and pushing stagings, the uniquifier
- [`runbot_merge/models/pull_requests.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py): pull request states, staging states, splitting, fast-forwarding
- [`runbot_merge/models/batch.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/batch.py): batches across repositories
- [`runbot_merge/models/commands.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/commands.py): the review command parser
- Graydon Hoare, [*Technicalities: "not rocket science"*](https://graydon2.dreamwidth.org/1597.html) (2014): the rule this design follows
- [GitHub merge queue documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue) and [Zuul gating documentation](https://zuul-ci.org/docs/zuul/latest/gating.html)
