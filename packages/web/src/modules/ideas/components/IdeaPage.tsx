import { css, cx } from "@styled-system/css";
import type { ReactNode } from "react";
import { pageTransitionClass } from "@/styles/md3-interaction";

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
			className={cx(
				css({
					width: "100%",
					flexGrow: 1,
					padding: { base: "16px", sm: "24px", lg: "32px" },
				}),
				pageTransitionClass,
			)}
		>
			<div
				className={css({
					width: "100%",
					maxWidth: "960px",
					marginInline: "auto",
					display: "flex",
					flexDirection: "column",
					gap: "24px",
				})}
			>
				<header
					className={css({
						display: "flex",
						flexDirection: { base: "column", sm: "row" },
						justifyContent: "space-between",
						alignItems: { base: "flex-start", sm: "center" },
						gap: "16px",
					})}
				>
					<div
						className={css({
							display: "flex",
							flexDirection: "column",
							gap: "4px",
						})}
					>
						<h1
							className={css({
								fontSize: "26px",
								fontWeight: 700,
								letterSpacing: "-0.02em",
								lineHeight: "1.25",
								color: "md.onSurface",
								margin: 0,
							})}
						>
							{title}
						</h1>
						{description && (
							<p
								className={css({
									fontSize: "14px",
									lineHeight: "1.5",
									color: "md.onSurfaceVariant",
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
