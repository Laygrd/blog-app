import { ComponentStory, ComponentMeta } from '@storybook/react';

import { ListBoxTheme } from '@/shared/ui/Popups'
import { CountrySelect } from './CountrySelect';


export default {
    title: 'entities/Country/CountrySelect',
    component: CountrySelect,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof CountrySelect>;

const Template: ComponentStory<typeof CountrySelect> = (args) => <CountrySelect {...args} />;

export const Primary = Template.bind({});
Primary.args = {
};

export const Underline = Template.bind({});
Underline.args = {
    theme: ListBoxTheme.UNDERLINE
};
