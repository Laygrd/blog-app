import { ComponentStory, ComponentMeta } from '@storybook/react';

import { StoreDecorator } from '@/shared/config/storybook/decorators/StoreDecorator';
import LoginForm from './LoginForm';


export default {
    title: 'features/AuthByUsername/LoginForm',
    component: LoginForm,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof LoginForm>;

const Template: ComponentStory<typeof LoginForm> = (args) => <LoginForm {...args} />;

export const Primary = Template.bind({});
Primary.args = {};
Primary.decorators = [StoreDecorator({ 
    loginForm: {
        username: 'user1',
        password: 'password',
    }
})]

export const Error = Template.bind({});
Error.args = {};
Error.decorators = [StoreDecorator({ 
    loginForm: {
        username: 'user1',
        password: 'password',
        error: 'ERROR'
    }
})]

export const Pending = Template.bind({});
Pending.args = {};
Pending.decorators = [StoreDecorator({ 
    loginForm: {
        username: 'user1',
        password: 'password',
        isLoading: true,
    }
})]
