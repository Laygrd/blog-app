import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { getArticleDetailsData } from '@/entities/Article';

import { AppLink } from '@/shared/ui/AppLink';
import { classNames } from '@/shared/lib/classNames/classNames';
import { Button, ButtonTheme } from '@/shared/ui/Button';
import { getRouteArticleEdit, getRouteArticles } from '@/shared/const/router';

import { getCanEditArticle } from '../../model/selectors/article/getCanEditArticle/getCanEditArticle';
import cls from './ArticleDetailsPageHeader.module.scss';


interface ArticleDetailsPageHeaderProps {
   className?: string;
}

export const ArticleDetailsPageHeader = (props: ArticleDetailsPageHeaderProps) => {
    const { className } = props;
    const { t } = useTranslation('article_details')

    const canEdit = useSelector(getCanEditArticle);
    const article = useSelector(getArticleDetailsData);

    if (!article) {
        return null;
    }

    return (
        <div className={classNames(cls.ArticleDetailsPageHeader, {}, [className])}>
            <AppLink
                className={cls.backLink}
                to={getRouteArticles()}
            >   
                <Button
                    className={cls.editBtn}
                    theme={ButtonTheme.OUTLINE}
                >
                    {t('backLink')}
                </Button>
            </AppLink>
            { canEdit &&
                <AppLink
                    className={cls.editLink}
                    to={getRouteArticleEdit(article.id)}
                >
                    <Button
                        theme={ButtonTheme.OUTLINE}
                    >
                        {t('editBtn')}
                    </Button>
                </AppLink>
            }
        </div>
    );
};
