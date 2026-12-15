---
title: The Life of an Odoo Pull Request
summary: How one bug fix travels from a developer's branch to every supported version of Odoo, through three bots that live in one public repository
date: 2026-12-15
category: Developer infrastructure
tags: [ci, github, open-source, devops, odoo]
---
# The Life of an Odoo Pull Request

Odoo is open source, and it's big. I counted a checkout of the Community repository's `master` branch in December 2026: about 9,800 Python files holding roughly 1.46 million lines of Python (1.2 million without blank lines and comments), plus another 1.6 million lines of JavaScript, spread over 656 addons. That's one repository. Odoo Enterprise lives in a second, private repository and builds on top of it.

Now add versions. Customers run several major releases at the same time, and a bug found in `17.0` usually exists in `18.0`, `19.0` and `master` too. A fix has to be tested against both repositories, merged without breaking a branch that hundreds of developers share, and then carried forward into every newer version.

Nobody does that by hand. Three bots do: **Runbot** builds and tests, the **merge bot** merges, and the **forward-port bot** carries fixes forward. All three are Odoo modules in the public [odoo/runbot](https://github.com/odoo/runbot) repository, under LGPL-3. In this essay we follow one pull request through all of them, and look at the code that moves it along.

Code excerpts come from the runbot repository's `19.0` branch at commit [`e6d512c`](https://github.com/odoo/runbot/tree/e6d512c5d6f43201d42851fbcc41ecf123135ec0), trimmed where marked with `...`.

![A change is pushed to Community and Enterprise, built by Runbot, approved, merged by the merge bot, then forward-ported to every newer version](/blogs/life-of-an-odoo-pull-request/01-one-change-three-bots.png)
*The whole journey: one change, three bots, every supported version.*

## The change we'll follow

Say a tax amount rounds incorrectly on invoices in `17.0`. The fix needs a change in Community (where the tax computation lives) and a small matching change in Enterprise (a report that relies on it).

The developer creates a branch called `17.0-fix-tax` in both repositories, pushes both to Odoo's development forks, and opens two pull requests against `17.0`. The branch name isn't just a convention for humans. As we'll see, the bots read it.

## Step 1: Runbot finds the commits

You might expect a CI system to react to GitHub webhooks. Runbot does receive them, but look at what its webhook handler does with a push:

```python
if not payload or event == 'push':
    remote.repo_id._set_hook_time(time.time())
```

[runbot/controllers/hook.py#L65-L66](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/controllers/hook.py#L65-L66)

It writes down a timestamp. That's all. It doesn't trust the webhook's content, and it doesn't fetch anything during the request. The fetching happens in Runbot's own scheduler, which runs `git fetch` on each repository. Depending on the repository's configuration, the scheduler fetches when it sees a new hook timestamp (`hook` mode) or every five minutes (`poll` mode), and it polls every 30 seconds while a batch is still collecting commits.

Git is the source of truth, and the webhook is only a nudge. Lost webhooks are a fact of life with GitHub. In this design a lost one costs a few minutes of delay, never a missed commit. Pull requests are fetched as plain Git refs too, through a `+refs/pull/*/head` refspec, so a pull request's commits arrive the same way as any branch's.

## Step 2: Bundles and batches

Runbot now has two new branches, one per repository, and both are called `17.0-fix-tax`. It needs to know they belong together, because the Enterprise change won't pass its tests without the Community one.

Runbot's answer is a **bundle**: every branch with the same name, across all repositories, belongs to one bundle. For a pull request, the name comes from its GitHub label (`owner:branch`):

```python
if branch.is_pr and branch.pull_head_name:
    _, name = branch.pull_head_name.split(':')
    if branch.pull_head_remote_id:
        reference_name = name
    else:
        reference_name = branch.pull_head_name  # repo is not known, ...
```

[runbot/models/branch.py#L94-L99](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/branch.py#L94-L99)

If the pull request comes from a fork Runbot knows, the bundle is named after the branch alone, so `odoo-dev:17.0-fix-tax` becomes `17.0-fix-tax`. A pull request from an unknown fork keeps the full `owner:branch` label, so a stranger's `17.0-fix-tax` can't end up in the same bundle as ours. The `17.0-` prefix also tells Runbot which version the bundle is based on, and therefore which commit to test the other repositories at.

![Runbot groups branches with the same name into one bundle, waits 60 seconds after the last push, then creates builds and reuses any build whose code it has already tested](/blogs/life-of-an-odoo-pull-request/02-bundle-and-batch.png)
*Branches are grouped by name across repositories, and a batch waits for pushes to settle before it starts.*

A bundle keeps changing as people push. The thing that actually gets tested is a **batch**: a frozen set of commits, one per repository. A batch goes through `preparing`, `ready` and `done` (or `skipped`), and the interesting state is the first one:

```python
def _process(self):
    processed = self.browse()
    for batch in self:
        process_delay = batch.bundle_id.project_id.process_delay
        if batch.state == 'preparing' and (
            process_delay == 0 or
            batch.last_update <= datetime.datetime.now() - datetime.timedelta(seconds=process_delay)
        ):
            batch._prepare()
```

[runbot/models/batch.py#L129-L137](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/batch.py#L129-L137)

`process_delay` defaults to 60 seconds, and every new commit in the bundle updates `last_update`. So a batch only starts once the bundle has been quiet for a minute. This is a debounce, the same trick a search box uses to wait until you stop typing. Our developer pushed Community at 10:00:05 and Enterprise at 10:00:40. Without the debounce, Runbot would test the new Community code with the old Enterprise code, fail, and then test again. With it, both commits land in one batch.

When a newer batch arrives in the same bundle, older batches that aren't finished yet are marked `skipped`. Only the latest state of the branch is worth testing.

## Step 3: Builds that know when to skip

Preparing a batch creates builds, one for each *trigger* configured for the project (the full test suite, for example). Each build has a parameters record, and before creating one, Runbot checks whether it has seen exactly the same thing before:

```python
def create(self, vals_list):
    records = self.browse()
    for vals in vals_list:
        params = self.new(vals)
        record = self._find_existing(params.fingerprint)
        if record:
            records |= record
        else:
            records |= super().create(self._convert_to_write(params._cache))
    return records
```

[runbot/models/build.py#L269-L278](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/build.py#L269-L278)

The fingerprint is a SHA-256 over the build's configuration and the commits it contains, where each commit is identified by its **tree hash** (the hash of its files), not its commit id. Rebase a branch without changing any file, or push the same code under a different commit, and the fingerprint is the same. Runbot reuses the build it already has instead of running the tests again. A unique constraint on the fingerprint column makes sure two builds with the same fingerprint can't both exist.

Builds that do need to run are spread over a fleet of build hosts according to their free slots. Each one runs inside a Docker container, with its own PostgreSQL data directory and, by default, no network:

```python
network_mode=None if network_enabled else 'none',
```

[runbot/container.py#L344](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/container.py#L344)

A test that quietly depends on the internet fails here, instead of passing on a developer's laptop and failing on a customer's server. When a build finishes, Runbot reports the result to GitHub as a commit status, such as `ci/runbot`, on the commits it tested.

## Step 4: Review

Our two pull requests are green. Now a reviewer reads them and, instead of clicking *Approve* in GitHub, leaves a comment for the merge bot: `robodoo r+`.

The merge bot keeps its own copy of every pull request, updated from GitHub webhooks, and decides who may approve. Reviewers get rights per repository. Approving your *own* pull request is a separate right:

```python
is_admin = self.env['res.partner.review'].search_count([
    ('partner_id', '=', user.id),
    ('repository_id', '=', self.repository.id),
    ('review', '=', True) if self.author != user else ('self_review', '=', True),
]) == 1
```

[runbot_merge/models/pull_requests.py#L1175-L1179](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py#L1175-L1179)

Reviewers can also delegate approval on a specific pull request to its author with `delegate+`, which is handy for external contributors. And a new push after `r+` clears the approval, so it always refers to the code that's there now.

The merge bot also groups our two pull requests into a **batch** of its own. It's the same idea as Runbot's bundle, applied to merging: pull requests with the same label and target in different repositories land together or not at all.

## Step 5: The merge

Once both pull requests are approved and green, the batch is ready. The merge bot does not merge it into `17.0` directly. It builds what `17.0` would look like with this batch and up to seven others merged in, pushes that to a throwaway `staging.17.0` branch in both repositories, and waits for Runbot to test it. Only if that combination is green does `17.0` move, by fast-forward, to exactly the commits that were tested.

That step has enough interesting machinery for its own essay: how batches are picked, why a dummy "force rebuild" commit gets created, how a failed staging is bisected to find the guilty change, and how the bot moves two repositories forward with no transaction between them. That's [Part 2](/blogs/why-odoo-never-merges-directly). For now, assume it worked: the fix is in `17.0` in both repositories.

## Step 6: Forward-porting

The fix is in `17.0`, but `18.0`, `19.0` and `master` still have the bug. This is where the forward-port bot takes over.

When a staging succeeds, the merged batch goes into a queue. The forward-port bot picks it up and cherry-picks the original commits onto the **next** active branch, and only the next one. It does this with `git merge-tree` and `git commit-tree` in a bare repository, without a checkout, and opens a new pull request titled `[FW] ...` from its own GitHub account.

So when does it continue to `19.0`? Not when the `18.0` pull request is merged, but when its CI is green:

```python
if not force_fw and batch.source.fw_policy != 'skipci' \
        and (invalid := batch.prs.filtered(lambda p: p.status != 'success')):
    ...
    continue
```

[runbot_merge/models/batch.py#L430-L438](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/batch.py#L430-L438)

Waiting for CI means each version's port is tested before the next one is built on top of it. Not waiting for the merge means the chain doesn't stall on human review at every step. The forward-ported pull requests still each need their own `r+` and their own staging before they land. The `fw=skipci` command removes even the CI wait for urgent cases. Runbot cooperates too: it recognizes forward-port branches, builds all their triggers right away, and moves their first batch up the queue by five hours.

![After the original pull request merges, the forward-port bot opens the next one; a conflict on 19.0 detaches the chain until a person fixes and merges it](/blogs/life-of-an-odoo-pull-request/03-forward-port-chain.png)
*Each hop waits for the previous one's CI. A conflict pauses the chain until a person resolves it.*

### When the cherry-pick conflicts

Code drifts between versions, so sooner or later a cherry-pick fails. The bot doesn't give up and doesn't drop the change. It opens the pull request anyway, with the conflict markers committed in the files, and labels it `conflict`. The key line is in the code that creates the pull request:

```python
'parent_id': pr.id if not has_conflicts else False,
```

[runbot_merge/models/batch.py#L380](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/batch.py#L380)

A conflicting port is created *without a parent*. That detaches it from the chain, and the follow-up code above skips any batch whose pull requests have no parent. The chain stops at `19.0`. The bot comments on the pull request with the conflict details, a developer resolves the markers and pushes, and the pull request goes through review and staging like any other. Once it's merged, it acts as a new original, and the forward-port continues from `19.0` to `master`.

The chain also stops on purpose: when there's no newer active branch, at an `up to` limit a reviewer set, with `fw=no`, or when the pull requests of one batch don't agree on what the next branch is.

## Tradeoffs

### Strengths

- **Git, not webhooks, is the source of truth.** Lost webhooks cost minutes, not commits.
- **Changes that span repositories are first-class.** Runbot tests them together through bundles, and the merge bot merges them together through batches. Both work off the branch name the developer chose.
- **CI time isn't wasted on duplicates.** The 60-second debounce and the tree-hash fingerprint both avoid builds whose result is already known or about to be stale.
- **Forward-porting is automatic but reviewed.** Every version gets its own pull request, CI run and approval, so the change is checked against each version's code.

### Weaknesses

- **Latency adds up.** A poll interval, a one-minute debounce, CI, review, a staging run, and then the same again for each newer version. A fix reaching `master` from an old version can take days, mostly waiting on people.
- **Conflicts stop the chain.** One conflicting version blocks every newer one until someone fixes it, and conflicts tend to appear in the versions with the most drift.
- **Every forward-port is another pull request to approve.** That's the price of reviewing each port rather than trusting the cherry-pick.
- **Branch names carry meaning.** A typo in the version prefix or a mismatched name across repositories changes how the change is grouped and tested.

## What to take away

Treat external events as hints and re-read the real state. Group related changes by an identifier the developer already controls. Wait for activity to settle before spending CI time, and identify work by its content so you never run the same test twice. When a change has to reach several versions, move one hop at a time, test each one, and make a conflict a visible, owned pull request instead of a silent failure.

Next: [Part 2, why Odoo never merges a pull request directly](/blogs/why-odoo-never-merges-directly), a close look at the merge bot's staging.

## References

- [odoo/runbot](https://github.com/odoo/runbot): Runbot, the merge bot (`runbot_merge`) and the forward-port bot (`forwardport`), LGPL-3
- [`runbot/controllers/hook.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/controllers/hook.py): webhook intake
- [`runbot/models/branch.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/branch.py) and [`runbot/models/batch.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/batch.py): bundle names and batch preparation
- [`runbot/models/build.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/models/build.py) and [`runbot/container.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot/container.py): build fingerprints and containers
- [`runbot_merge/models/pull_requests.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/pull_requests.py) and [`runbot_merge/models/batch.py`](https://github.com/odoo/runbot/blob/e6d512c5d6f43201d42851fbcc41ecf123135ec0/runbot_merge/models/batch.py): review rights and forward-port follow-ups
- [odoo/odoo](https://github.com/odoo/odoo): Odoo Community. Line counts measured on a `master` checkout in December 2026 with `find` and `wc -l`; they include tests.
