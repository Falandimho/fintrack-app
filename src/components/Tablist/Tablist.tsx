import * as Styled from "./Tablist.styles"

interface TablistProps {
    children: React.ReactNode;
}

export function Tablist ({ children }: TablistProps) {
    return (
        <Styled.Tablist>{children}</Styled.Tablist>
    );
}