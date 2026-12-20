import api from "./axios";

// ✅ Create Transaction
export const createTransaction = async (data, orgId) => {
  const res = await api.post("/transactions", data, {
    headers: {
      "x-org-id": orgId,
    },
  });
  return res.data;
};

// ✅ Get All Transactions
export const getAllTransactions = async (orgId, page = 1, limit = 10) => {
  const res = await api.get(`/transactions?page=${page}&limit=${limit}`, {
    headers: {
      "x-org-id": orgId,
    },
  });
  return res.data;
};

// Fetch every page (100 rows per request) — used for CSV export
export const getEveryTransaction = async (orgId) => {
  const first = await getAllTransactions(orgId, 1, 100);
  const rows = [...first.data];

  for (let page = 2; page <= first.pagination.totalPages; page++) {
    const next = await getAllTransactions(orgId, page, 100);
    rows.push(...next.data);
  }

  return rows;
};

// ✅ Get Transaction by ID
export const getTransaction = async (id, orgId) => {
  const res = await api.get(`/transactions/${id}`, {
    headers: {
      "x-org-id": orgId,
    },
  });
  return res.data;
};

// ✅ Reverse Transaction
export const reverseTransaction = async (id, orgId) => {
  const res = await api.post(
    `/transactions/${id}/reverse`,
    {},
    {
      headers: {
        "x-org-id": orgId,
      },
    }
  );
  return res.data;
};