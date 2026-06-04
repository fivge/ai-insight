import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
	component: About,
});

function About() {
	return (
		<div className={style({ flexGrow: 1, backgroundColor: "red-100" })}>
			<div className={style({ height: 600 })}>About</div>
			<div className={style({ height: 600 })}>About</div>
			<div className={style({ height: 600 })}>About</div>
		</div>
	);
}
