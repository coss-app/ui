import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const typographyH1Variants = cva("font-semibold text-heading", {
  variants: {
    size: {
      default: "text-25 leading-tight",
      display: "text-3xl leading-tight",
      hero: "text-40 leading-tight",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

const typographyPVariants = cva("leading-normal text-foreground", {
  variants: {
    size: {
      default: "text-sm leading-normal",
      lg: "text-base leading-normal",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

function TypographyH1({
  className,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"h1"> &
  VariantProps<typeof typographyH1Variants>) {
  return useRender({
    defaultTagName: "h1",
    props: mergeProps<"h1">(
      { className: cn(typographyH1Variants({ size }), className) },
      props
    ),
    render,
    state: { slot: "typography-h1", size },
  })
}

function TypographyH2({
  className,
  render,
  ...props
}: useRender.ComponentProps<"h2">) {
  return useRender({
    defaultTagName: "h2",
    props: mergeProps<"h2">(
      {
        className: cn(
          "text-xl leading-tight font-semibold text-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-h2" },
  })
}

function TypographyH3({
  className,
  render,
  ...props
}: useRender.ComponentProps<"h3">) {
  return useRender({
    defaultTagName: "h3",
    props: mergeProps<"h3">(
      {
        className: cn(
          "text-lg leading-tight font-semibold text-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-h3" },
  })
}

function TypographyH4({
  className,
  render,
  ...props
}: useRender.ComponentProps<"h4">) {
  return useRender({
    defaultTagName: "h4",
    props: mergeProps<"h4">(
      {
        className: cn(
          "text-base leading-normal font-semibold text-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-h4" },
  })
}

function TypographyLead({
  className,
  render,
  ...props
}: useRender.ComponentProps<"p">) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      {
        className: cn(
          "text-base leading-normal text-muted-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-lead" },
  })
}

function TypographyP({
  className,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"p"> & VariantProps<typeof typographyPVariants>) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      { className: cn(typographyPVariants({ size }), className) },
      props
    ),
    render,
    state: { slot: "typography-p", size },
  })
}

function TypographyMuted({
  className,
  render,
  ...props
}: useRender.ComponentProps<"p">) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      {
        className: cn(
          "text-sm leading-normal text-muted-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-muted" },
  })
}

function TypographySmall({
  className,
  render,
  ...props
}: useRender.ComponentProps<"small">) {
  return useRender({
    defaultTagName: "small",
    props: mergeProps<"small">(
      {
        className: cn(
          "text-13 leading-normal text-muted-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-small" },
  })
}

function TypographyBlockquote({
  className,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"blockquote"> &
  VariantProps<typeof typographyPVariants>) {
  return useRender({
    defaultTagName: "blockquote",
    props: mergeProps<"blockquote">(
      {
        className: cn(
          typographyPVariants({ size }),
          "border-s-2 border-border-strong ps-4 text-muted-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-blockquote", size },
  })
}

function TypographyList({
  className,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"ul"> & VariantProps<typeof typographyPVariants>) {
  return useRender({
    defaultTagName: "ul",
    props: mergeProps<"ul">(
      {
        className: cn(
          typographyPVariants({ size }),
          "flex list-disc flex-col gap-2 ps-5 [&:is(ol)]:list-decimal",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-list", size },
  })
}

function TypographyInlineCode({
  className,
  render,
  ...props
}: useRender.ComponentProps<"code">) {
  return useRender({
    defaultTagName: "code",
    props: mergeProps<"code">(
      {
        className: cn(
          "rounded-sm bg-muted px-1.5 py-0.5 font-mono text-13 text-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-inline-code" },
  })
}

function TypographyLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "rounded-sm text-info underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "typography-link" },
  })
}

export {
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyH4,
  TypographyLead,
  TypographyP,
  TypographyMuted,
  TypographySmall,
  TypographyBlockquote,
  TypographyList,
  TypographyInlineCode,
  TypographyLink,
  typographyH1Variants,
  typographyPVariants,
}
