/**
 * Panda emits one atomic class per property/value (`bd-c_transparent`). When
 * two composed recipes set the same property on one element, which one wins
 * depends on stylesheet order rather than intent (this once hid the Outlined
 * button border). Returns the properties that carry more than one
 * unconditional atomic class.
 */
export function conflictingProperties(element: Element) {
	const byProperty = new Map<string, string[]>();
	for (const className of element.classList) {
		if (className.includes(":")) continue;
		const separator = className.indexOf("_");
		if (separator < 0) continue;
		const property = className.slice(0, separator);
		byProperty.set(property, [...(byProperty.get(property) ?? []), className]);
	}
	return [...byProperty.values()].filter((classes) => classes.length > 1);
}

/** Conflicts on the element and all of its descendants, keyed by tag. */
export function conflictsInTree(root: Element) {
	return [root, ...root.querySelectorAll("*")].flatMap((element) =>
		conflictingProperties(element).map(
			(classes) => `${element.tagName.toLowerCase()}: ${classes.join(" | ")}`,
		),
	);
}
