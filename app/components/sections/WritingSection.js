import { ArrowUpRight, PenLine } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";

export function WritingSection({ posts }) {
  return (
    <section className="content-section writing-section" id="writing" aria-labelledby="writing-title">
      <SectionHeading id="writing-title" number="04">Writing</SectionHeading>
      <p className="writing-intro">
        A technical series on what I learn building accounting software at Odoo: ERP concepts,
        e-invoicing, localisation and the engineering behind them. The first posts are drafted
        and publishing soon.
      </p>
      <ol className="writing-list">
        {posts.map((post, index) => (
          <Reveal as="li" className="writing-card" key={post.title} delay={index * 0.06}>
            <p className="writing-meta">{post.topic}</p>
            <h3>
              {post.href ? (
                <a href={post.href} target="_blank" rel="noreferrer">
                  {post.title}<ArrowUpRight size={18} aria-hidden="true" />
                </a>
              ) : post.title}
            </h3>
            <p>{post.summary}</p>
            {post.href ? null : (
              <p className="writing-soon"><PenLine size={14} aria-hidden="true" />Coming soon</p>
            )}
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
