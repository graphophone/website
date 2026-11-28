"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { createPlaylistEndpoint } from '@/constants/api';
import { ToastContext } from '@/context/toastContext';
import { UserContext } from '@/context/userContext';
import { isRequestError } from '@/lib/error';
import { PlaylistForm, playlistSchema } from '@/types/playlist/forms';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Globe, Lock } from 'phosphor-react';
import { useContext, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

const visibilityOptions = [
  { label: 'Public', value: 'public', icon: <Globe /> },
  { label: 'Private', value: 'private', icon: <Lock /> },
];

function CreatePlaylistPage() {
  const router = useRouter();
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);

  const createPlaylistForm = useForm<PlaylistForm>({
    resolver: zodResolver(playlistSchema),
    defaultValues: {
      name: '',
      visibility: 'public',
    },
    mode: 'onTouched',
  });

  const handleSubmit = async (data: PlaylistForm) => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(createPlaylistEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // send visibility once the backend supports playlist access modes
      body: JSON.stringify({
        name: data.name,
      }),
    });

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to create playlist",
        description: "Try again later",
        type: "error",
      });
      setIsLoading(false);
      return;
    }

    const playlistId: number = await response.json();
    toastContext.show({
      title: "Playlist created",
      type: "success",
    });
    router.push(`/playlist/${playlistId}`);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Create playlist</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="create-playlist-form" onSubmit={createPlaylistForm.handleSubmit(handleSubmit)}>
          <FieldGroup className="flex flex-col md:flex-row gap-4 md:gap-2">
            <Controller
              name="name"
              control={createPlaylistForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">
                    Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Playlist name"
                    autoComplete="off"
                    className="placeholder:text-foreground/50"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="visibility"
              control={createPlaylistForm.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="visibility">
                    Visibility
                  </FieldLabel>
                  <NativeSelect
                    {...field}
                    id="visibility"
                    icon={visibilityOptions.find(option => option.value === field.value)?.icon}
                  >
                    {visibilityOptions.map(option => (
                      <NativeSelectOption key={option.value} value={option.value}>
                        {option.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="gap-2.5">
        <Button
          className="cursor-pointer relative"
          disabled={!createPlaylistForm.formState.isValid || isLoading}
          type="submit"
          form="create-playlist-form"
        >
          {isLoading && (
            <div className="absolute w-full h-full flex items-center justify-center">
              <Spinner />
            </div>
          )}
          <span className={isLoading ? "opacity-0" : ""}>Create</span>
        </Button>
        <Button
          className="cursor-pointer"
          variant="outline"
          onClick={() => createPlaylistForm.reset()}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  )
}

export default CreatePlaylistPage
