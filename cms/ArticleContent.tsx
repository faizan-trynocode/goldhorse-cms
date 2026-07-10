"use client";

function isHtmlContent(content: string) {
  return /<[a-z][\s\S]*>/i.test(content);
}

type ArticleContentProps = {
  content: string;
  className?: string;
};

export default function ArticleContent({ content, className = "" }: ArticleContentProps) {
  if (!content.trim()) {
    return null;
  }

  if (isHtmlContent(content)) {
    return (
      <div
        className={`article-content ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return (
    <p
      className={`whitespace-pre-wrap text-base leading-7 text-zinc-700 dark:text-zinc-300 ${className}`}
    >
      {content}
    </p>
  );
}
