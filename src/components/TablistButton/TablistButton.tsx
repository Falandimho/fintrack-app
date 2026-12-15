import * as S from "./TablistButton.styles"

interface TablistButtonProps {
    title: string;
    to: string;
}

export function TablistButton ({ title, to }: TablistButtonProps) {
    return (
        <S.Link to={to} end={to === "/"}>
            {({ isActive }) => (
                <S.Button as="span" $active={isActive}>{title}</S.Button>
            )}
        </S.Link>
    );
}