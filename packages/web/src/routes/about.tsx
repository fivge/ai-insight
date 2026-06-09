import { Button } from "@react-spectrum/s2/Button";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { createFileRoute } from "@tanstack/react-router";
import { httpClient } from "@/core/api";

export const Route = createFileRoute("/about")({
	component: About,
});

function About() {
	const onClick1 = async () => {
		const res = await httpClient.api.ideas[":id"].$get({
			param: { id: "71212e07-9a6a-4e54-8ed2-1e83fc4d94a1" },
		});

		const data = await res.json();

		console.log("res", res, data, data.data?.id);
	};

	const onClick2 = async () => {
		try {
			const res = await httpClient.api.ideas[":id"].$get({
				param: { id: "fooo" },
			});

			const data = await res.json();

			console.log("res", res, data, data.data?.id);
		} catch (error) {
			console.log("error", error);
		}
	};

	return (
		<div className={style({ flexGrow: 1, backgroundColor: "red-100" })}>
			<div className={style({ height: 600 })}>About</div>
			<div>
				<Button onPress={onClick1}>Test 1</Button>
				<Button onPress={onClick2}>Test 2</Button>
			</div>
			<div className={style({ height: 600 })}>About</div>
			<div className={style({ height: 600 })}>About</div>
		</div>
	);
}
