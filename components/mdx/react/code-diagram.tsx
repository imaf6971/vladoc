import { Children, type ReactNode } from "react";
import { isValidElement } from "react";

interface CodeDiagramProps {
  children: ReactNode;
  flip?: boolean;
}

/**
 * CodeDiagram - Displays code blocks side-by-side with images
 * Used to show code examples alongside visual diagrams
 */
export function CodeDiagram({ children, flip = false }: CodeDiagramProps) {
  const childrenArray = Children.toArray(children);

  // Separate images from other content
  const illustration = childrenArray.filter((child) => {
    if (!isValidElement(child)) return false;
    return child.type === "img";
  });

  // Process other content, rendering code blocks with custom styling
  const content = childrenArray.map((child, index) => {
    if (!isValidElement(child)) return child;

    // Check if this is a pre element (code block)
    const typeName =
      typeof child.type === "string"
        ? child.type
        : (child.type as { mdxName?: string; displayName?: string; name?: string })
            ?.mdxName ||
          (child.type as { mdxName?: string; displayName?: string; name?: string })
            ?.displayName ||
          (child.type as { mdxName?: string; displayName?: string; name?: string })
            ?.name ||
          "";

    if (typeName === "pre" || child.type === "pre") {
      // Render code block without margins
      return (
        <div
          key={child.key || index}
          className="[&_pre]:!my-0 [&_pre]:!shadow-none"
        >
          {child}
        </div>
      );
    }

    // Skip images (they're handled separately)
    if (child.type === "img") {
      return null;
    }

    // Return other content as-is
    return child;
  });

  // Filter out null values
  const filteredContent = content.filter((item) => item !== null);

  if (flip) {
    return (
      <section className="my-8 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-4">
        <div className="py-4">{illustration}</div>
        <div className="flex flex-col justify-center">{filteredContent}</div>
      </section>
    );
  }

  return (
    <section className="my-8 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-4">
      <div className="flex flex-col justify-center">{filteredContent}</div>
      <div className="py-4">{illustration}</div>
    </section>
  );
}

