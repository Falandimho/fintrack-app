import type { ReactNode } from "react";
import { PiggyBank } from "lucide-react";
import * as S from "./PageHeader.styles.tsx";

interface PageHeaderProps {
  children?: ReactNode;
}

export function PageHeader({ children }: PageHeaderProps) {
  return (
    <S.Header>
      <S.Left>
        <S.IconBox>
          <PiggyBank size={20} />
        </S.IconBox>
        <S.Texts>
          <S.Title>Painel Financeiro</S.Title>
          <S.Subtitle>Controle suas receitas e despesas</S.Subtitle>
        </S.Texts>
      </S.Left>

      {children && <S.Actions>{children}</S.Actions>}
    </S.Header>
  );
}