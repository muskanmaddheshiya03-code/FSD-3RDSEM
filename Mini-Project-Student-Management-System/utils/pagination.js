// Pure pagination helper for API list endpoints

function paginate(items, pageParam, limitParam) {
  const totalItems = items.length;
  const hasPagination = pageParam !== undefined || limitParam !== undefined;
  if (!hasPagination) {
    return {
      data: items,
      pagination: {
        page: 1,
        limit: totalItems || 1,
        totalItems,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };
  }

  const limit = Math.max(1, Math.min(100, Number.parseInt(limitParam, 10) || 10));
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const page = Math.max(1, Math.min(totalPages, Number.parseInt(pageParam, 10) || 1));
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

module.exports = { paginate };
