import type { HTMLAttributes, ReactNode } from "react";

export type ThumbnailProps = {
    /** The picture itself. Without it the icon shows. */
    image?: string;
    icon?: ReactNode;
    /** For the icon. Its background is a light shade of the same colour. */
    color?: string;
};

type OwnProps = ThumbnailProps & Omit<HTMLAttributes<HTMLElement>, "color" | "children">;

export function Thumbnail({ image, icon, color, className = "", style, ...props }: OwnProps) {
    const classes = `ui-thumbnail ${className}`;

    if (image) {
        return <img className={classes} style={style} src={image} alt="" {...props} />;
    }
    return (
        <span className={classes} style={{ color, ...style }} {...props}>
            {icon}
        </span>
    );
}
