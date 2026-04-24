import React from "react";

const SearchControls = React.memo(function SearchControls({
  searchText,
  selectedCategory,
  categories,
  sortOrder,
  onSearchChange,
  onCategoryChange,
  onSortChange,
}) {
  return (
    <>
      <input
        type="text"
        placeholder="Search products..."
        value={searchText}
        onChange={onSearchChange}
      />

      <select value={selectedCategory} onChange={onCategoryChange}>
        <option value="all">All categories</option>

        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <select value={sortOrder} onChange={onSortChange}>
        <option value="default">Sort by</option>
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>
    </>
  );
});

export default SearchControls;