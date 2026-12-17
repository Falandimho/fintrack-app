import * as S from "./Tablist.styles"

interface TablistProps {
    children: React.ReactNode;
}

export function Tablist ({ children }: TablistProps) {
    return (
        <S.Tablist>{children}</S.Tablist>
    );
}