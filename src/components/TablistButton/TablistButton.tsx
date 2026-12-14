import * as Styled from "./TablistButton.styles"

interface TablistButtonProps {
    title: string;
    to: string;
}

export function TablistButton ({ title, to }: TablistButtonProps) {
    return (
        <Styled.Link to={to} end={to === "/"}>
            {({ isActive }) => (
                <Styled.Button as="span" $active={isActive}>{title}</Styled.Button>
            )}
        </Styled.Link>
    );
}