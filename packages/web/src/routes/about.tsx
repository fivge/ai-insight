import { Button } from "@react-spectrum/s2/Button";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ApiError, httpClient } from "@/core/api";
import { queries } from "@/core/queries";

export const Route = createFileRoute("/about")({
	component: About,
});

function About() {
	const { isPending, error, data } = useQuery({
		...queries.ideas.ideasById("71212e07-9a6a-4e54-8ed2-1e83fc4d94a1"),
	});

	const onClick1 = async (id: string) => {
		try {
			const data = await httpClient.ideas[":id"].$get({
				param: { id },
			});

			console.log("******** data", data, data.id);
		} catch (error) {
			if (error instanceof ApiError) {
				console.log(error.status, error.message, error.errors);
			}
		}
	};

	console.log("******** useQuery", isPending, error, data);

	return (
		<div className={style({ flexGrow: 1, backgroundColor: "red-100" })}>
			<div className={style({ padding: 24, display: "flex", gap: 24 })}>
				<Button
					onPress={() => onClick1("71212e07-9a6a-4e54-8ed2-1e83fc4d94a1")}
				>
					Test 1
				</Button>
				<Button onPress={() => onClick1("foo")}>Test 2</Button>
			</div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
		</div>
	);
}
