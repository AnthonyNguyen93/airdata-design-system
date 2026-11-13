import React from 'react';
import { ListProps, ListItemProps, ListItemMetaProps } from './List.types';
export declare const ListItemMeta: React.FC<ListItemMetaProps>;
export declare const ListItem: React.FC<ListItemProps> & {
    Meta: typeof ListItemMeta;
};
export declare const List: (<T = any>(props: ListProps<T> & React.RefAttributes<HTMLDivElement>) => React.ReactElement) & {
    displayName?: string;
    Item: typeof ListItem;
};
//# sourceMappingURL=List.d.ts.map