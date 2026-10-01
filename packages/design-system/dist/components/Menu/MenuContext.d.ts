import * as React from 'react';
export interface MenuItemRegistration {
    id: string;
    ref: React.RefObject<HTMLButtonElement | null>;
    disabled: boolean;
}
export interface MenuContextValue {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    toggleOpen: () => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
    contentId: string;
    focusedIndex: number;
    setFocusedIndex: React.Dispatch<React.SetStateAction<number>>;
    items: MenuItemRegistration[];
    registerItem: (item: MenuItemRegistration) => void;
    unregisterItem: (id: string) => void;
    close: () => void;
    closeAndRestoreFocus: () => void;
}
export declare const MenuContext: React.Context<MenuContextValue | null>;
export declare function useMenuContext(): MenuContextValue;
//# sourceMappingURL=MenuContext.d.ts.map