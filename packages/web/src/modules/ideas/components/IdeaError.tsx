import { Button, ButtonGroup } from "@react-spectrum/s2/ButtonGroup";
import {
	Content,
	Heading,
	IllustratedMessage,
} from "@react-spectrum/s2/IllustratedMessage";
import ErrorIllustration from "@react-spectrum/s2/illustrations/linear/Error";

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
		<IllustratedMessage>
			<ErrorIllustration />
			<Heading>{title}</Heading>
			<Content>{message}</Content>
			<ButtonGroup>
				<Button variant="secondary" onPress={onAction}>
					{actionLabel}
				</Button>
			</ButtonGroup>
		</IllustratedMessage>
	);
}
