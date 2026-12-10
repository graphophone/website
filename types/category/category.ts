export interface CategoryData {
    id: number;
    name: string;
}

export interface CategoriesPage {
    categories: CategoryData[];
    lastId: number | null;
}
