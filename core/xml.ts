/**
 * @file xml.ts
 * @description Builds XML for Dataverse FetchXML queries from structured nodes, with escaped attributes.
 */

/** A structured XML element, used for Dataverse FetchXML queries. */
export interface XmlNode {
  name: string;
  attributes?: Record<string, string | number>;
  children?: XmlNode[];
}

/** Serializes XML with escaped attributes, independently of HTML and React markup. */
export function serializeXml(root: XmlNode): string {
  const document = globalThis.document.implementation.createDocument(null, root.name);
  /** Copies structured attributes and children into an XML document. */
  function fill(element: Element, node: XmlNode) {
    for (const [name, value] of Object.entries(node.attributes ?? {})) element.setAttribute(name, String(value));
    for (const child of node.children ?? []) {
      const elementChild = document.createElementNS(null, child.name);
      fill(elementChild, child);
      element.append(elementChild);
    }
  }
  fill(document.documentElement, root);
  return new XMLSerializer().serializeToString(document);
}
