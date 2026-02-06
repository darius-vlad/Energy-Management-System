import useSWR from 'swr';
import {fetcher} from "../services/fetchService.ts";
import type {DeviceInterface} from "../models/device-models/DeviceInterface.ts";

export function useMyDevices() {

    const key = '/device/my-devices';


    const {data, error, isLoading, mutate} = useSWR<DeviceInterface[]>(key, fetcher);

    return {

        devices: data,
        isLoading,
        isError: error,
        mutateDevices: mutate
    };
}