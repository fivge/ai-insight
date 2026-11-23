import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import type { ReactNode } from "react";

type IdeaPageProps = {
	title: string;
	description?: string;
	actions?: ReactNode;
	children: ReactNode;
};

export function IdeaPage({
	title,
	description,
	actions,
	children,
}: IdeaPageProps) {
	return (
		<main
			className={style({
				width: "full",
				flexGrow: 1,
				padding: { default: 16, sm: 24, lg: 32 },
			})}
		>
			<div
				className={style({
					width: "full",
					maxWidth: 960,
					marginX: "auto",
					display: "flex",
					flexDirection: "column",
					gap: 24,
				})}
			>
				<header
					className={style({
						display: "flex",
						flexDirection: { default: "column", sm: "row" },
						justifyContent: "space-between",
						alignItems: { default: "start", sm: "center" },
						gap: 16,
					})}
				>
					<div
						className={style({
							display: "flex",
							flexDirection: "column",
							gap: 4,
						})}
					>
						<h1 className={style({ font: "heading-xl", margin: 0 })}>
							{title}
						</h1>
						{description && (
							<p
								className={style({
									font: "body",
									color: "neutral-subdued",
									margin: 0,
								})}
							>
								{description}
							</p>
						)}
					</div>
					{actions}
				</header>
				{children}
			</div>
		</main>
	);
}
