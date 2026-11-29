import { AlertTriangle } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";

type IdeaErrorProps = {
	title: string;
	message: string;
	actionLabel: string;
	onAction: () => void;
};

export function IdeaError({
	title,
	message,
	actionLabel,
	onAction,
}: IdeaErrorProps) {
	return (
		<EmptyState
			icon={<AlertTriangle size={22} />}
			tone="error"
			title={title}
			description={message}
			actions={
				<Button variant="secondary" onClick={onAction}>
					{actionLabel}
				</Button>
			}
		/>
	);
}
