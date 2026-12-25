import { classNames } from '@/shared/lib/classNames/classNames';
import { Avatar, AvatarTheme } from '@/shared/ui/Avatar';
import { Text, TextSize } from '@/shared/ui/Text';
import { AppLink } from '@/shared/ui/AppLink';
import { HStack, VStack } from '@/shared/ui/Stack';
import { getRouteProfile } from '@/shared/const/router';
import { CommentCardSkeleton } from './CommentCardSkeleton';
import type { Comment } from '../../model/types/comment';
import cls from './CommentCard.module.scss';


interface CommentCardProps {
   className?: string;
   comment?: Comment;
   isLoading?: boolean;
}

export const CommentCard = (props: CommentCardProps) => {
    const {
        className,
        comment,
        isLoading = false,
    } = props;

    if (isLoading) {
        return ( <CommentCardSkeleton /> )
    }

    if (!comment) {
        return null;
    }

    return (
        <VStack 
            className={classNames(cls.CommentCard, {}, [className])}
            role="article"
            max
        >

            <AppLink to={getRouteProfile(comment.user.id)} >

                <HStack gap={'4'}>
                    <Avatar
                        src={comment?.user.avatarUrl || '' }
                        size={30}
                        theme={AvatarTheme.ROUNDED}
                        border={false}
                    />
                    <Text
                        title={comment?.user.username}
                        size={TextSize.M}
                    />
                </HStack>

            </AppLink>

            <Text
                className={cls.commentText}
                text={comment?.text}
                size={TextSize.M}
            />
        </VStack>
    );
};
