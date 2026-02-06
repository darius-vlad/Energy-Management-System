import {fetcher} from "../services/fetchService.ts";

import useSWR from "swr";
import type {UserDetailsInterface} from "../models/user-models/UserDetailsInterface.ts";
export function useAllUsers()
{
    const key = '/people'
    const {data, error, isLoading, mutate} = useSWR<UserDetailsInterface[]>(key, fetcher);

    return {
        users: data,
        isLoading,
        isError: error,
        mutateUsers: mutate
    }
}