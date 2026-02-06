import useSWR from 'swr';
import {fetcher} from "../services/fetchService.ts";
import type {HourlyEnergyInterface} from "../models/monitoring-models/HourlyEnergyInterface.ts";
import type {KeyedMutator} from 'swr';

interface DeviceHistoryResult {
    history: HourlyEnergyInterface[];
    isLoading: boolean;
    isError: Error | undefined;
    mutateHistory: KeyedMutator<HourlyEnergyInterface[]>;
}

export function useDeviceHistory(deviceId: string, date: string): DeviceHistoryResult {
    const key = deviceId && date
        ? `/monitor/device/${deviceId}?date=${date}`
        : null;

    const {data, error, isLoading, mutate} = useSWR<HourlyEnergyInterface[]>(key, fetcher, {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,

        refreshInterval: 0,
    });

    return {
        history: data ?? [],
        isLoading,
        isError: error,
        mutateHistory: mutate
    };
}