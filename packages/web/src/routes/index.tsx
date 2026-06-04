import { Button, Text } from "@react-spectrum/s2/Button";
import _3DAsset from "@react-spectrum/s2/icons/3DAsset";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div
			className={style({
				backgroundColor: "blue-100",
				flexGrow: 1,
			})}
		>
			<div
				className={style({
					padding: 24,
				})}
			>
				<Button>
					<_3DAsset />
					<Text>Save</Text>
				</Button>
				<Link to="/about">About</Link>
			</div>
		</div>
	);
}
