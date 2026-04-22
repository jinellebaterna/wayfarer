import { useContext } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "../components/context/auth-context";
import { followUser, unfollowUser } from "../api/user";

const useFollowMutation = () => {
  const auth = useContext(AuthContext);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, isFollowing }) =>
      isFollowing
        ? unfollowUser({ userId, token: auth.token })
        : followUser({ userId, token: auth.token }),

    onMutate: async ({ userId, isFollowing }) => {
      // Stop any in-flight refetches so they don't overwrite our optimistic change
      await queryClient.cancelQueries({ queryKey: ["users"] });
      await queryClient.cancelQueries({ queryKey: ["user", auth.userId] });

      // Save snapshots so we can roll back if the API fails
      const prevUsers = queryClient.getQueryData(["users"]);
      const prevCurrentUser = queryClient.getQueryData(["user", auth.userId]);

      // Update the target user's followers array in the ["users"] cache
      queryClient.setQueryData(["users"], (old) =>
        old?.map((u) =>
          u.id === userId
            ? {
                ...u,
                followers: isFollowing
                  ? u.followers.filter((id) => id !== auth.userId) // unfollow: remove me
                  : [...u.followers, auth.userId], // follow: add me
              }
            : u
        )
      );

      // Update your own following array in the ["user", auth.userId] cache
      queryClient.setQueryData(["user", auth.userId], (old) =>
        old
          ? {
              ...old,
              following: isFollowing
                ? old.following.filter((id) => id !== userId) // unfollow: remove them
                : [...old.following, userId], // follow: add them
            }
          : old
      );

      // Return snapshots — React Query passes this as `context` to onError
      return { prevUsers, prevCurrentUser };
    },

    onError: (_err, _vars, context) => {
      // API failed — restore both caches to what they were before the click
      queryClient.setQueryData(["users"], context.prevUsers);
      queryClient.setQueryData(["user", auth.userId], context.prevCurrentUser);
    },

    onSettled: () => {
      // Always re-sync with the server after the mutation (pass or fail)
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", auth.userId] });
    },
  });
};

export default useFollowMutation;
