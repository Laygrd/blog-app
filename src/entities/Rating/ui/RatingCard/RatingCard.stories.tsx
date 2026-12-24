import { ComponentStory, ComponentMeta } from '@storybook/react';
import { RatingCard } from './RatingCard';


export default {
    title: 'entities/Rating/RatingCard',
    component: RatingCard,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof RatingCard>;

const Template: ComponentStory<typeof RatingCard> = (args) => <RatingCard { ...args } />;

export const Primary = Template.bind({});
Primary.args = {};
Primary.decorators = [];

export const WithTitle = Template.bind({});
WithTitle.args = {
    title: 'Rate this component!'
};
WithTitle.decorators = [];
