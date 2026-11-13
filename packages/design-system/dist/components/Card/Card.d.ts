import * as React from 'react';
import { CardProps, CardMetaProps } from './Card.types';
declare const CardMeta: React.FC<CardMetaProps>;
export interface CardComponent extends React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLDivElement>> {
    Meta: typeof CardMeta;
}
export declare const Card: CardComponent;
export {};
//# sourceMappingURL=Card.d.ts.map