import { Button, Text } from "@react-spectrum/s2/Button";
import _3DAsset from "@react-spectrum/s2/icons/3DAsset";
import { createFileRoute } from "@tanstack/react-router";
import Header from "@/components/Header";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div>
			<Header />
			<div>
				<Button>
					<_3DAsset />
					<Text>Save</Text>
				</Button>
			</div>
		</div>
	);
}
