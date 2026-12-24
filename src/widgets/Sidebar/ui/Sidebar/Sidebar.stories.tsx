import { ComponentStory, ComponentMeta } from '@storybook/react';
import { Sidebar } from './Sidebar';
import { StoreDecorator } from '@/shared/config/storybook/decorators/StoreDecorator';


export default {
    title: 'widgets/Sidebar',
    component: Sidebar,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof Sidebar>;

const Template: ComponentStory<typeof Sidebar> = (args) => <Sidebar {...args} />;

export const PrimaryAuth = Template.bind({});
PrimaryAuth.args = {};
PrimaryAuth.decorators = [
    StoreDecorator({
        user: {
            authData: {}
        }
    })
];

export const PrimaryNotAuth = Template.bind({});
PrimaryNotAuth.args = {};
PrimaryNotAuth.decorators = [
    StoreDecorator({
        user: {}
    })
];
