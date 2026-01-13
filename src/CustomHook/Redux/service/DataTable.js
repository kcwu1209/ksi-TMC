import { createApi} from '@reduxjs/toolkit/query/react';
import axios from 'axios'

//axios的base query
const axiosBaseQuery =
  ({ baseUrl } = { baseUrl: '' }) =>
  async ({ url, method, data, params, headers }) => {
    try {
      const result = await axios({
        url: baseUrl + url,
        method,
        data,
        params,
        headers,
      })
      return { data: result.data }
    } catch (axiosError) {
      const err = axiosError
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      }
    }
  }

export const dataTableApi = createApi({
    reducerPath: 'dataTableApi',
    baseQuery: axiosBaseQuery({ baseUrl: 'https://watertrip.ksi.com.tw/AXIOSTEST/'}),
    endpoints: (builder) => ({
        getAllData: builder.query({ query: () => ({ url: 'FindList', method: 'get' }) }),
        findPageData: builder.query({ query: (params) => {
            const queryParams = params
                    ? Object.keys(params)
                        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
                        .join('&')
                    : '';
            return ({ url: 'FindPageList?'+queryParams, method: 'get' })
        } }),
        addData: builder.mutation({
            query: (body) => {
                return ({
                    url: 'Create',
                    method: 'post',
                    data:body,
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }
                })
            }
        }),
        deleteData: builder.mutation({
            query: (body) => {
                return ({
                    url: 'Delete',
                    method: 'delete',
                    data:body,
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }
                })

            }
        })
    }),
});

export const { useLazyGetAllDataQuery, useAddDataMutation, useDeleteDataMutation, useLazyFindPageDataQuery } = dataTableApi;