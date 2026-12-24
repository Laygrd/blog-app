import { ComponentStory, ComponentMeta } from '@storybook/react';
import { Navbar } from './Navbar';
import { StoreDecorator } from '@/shared/config/storybook/decorators/StoreDecorator';


export default {
    title: 'widgets/Navbar',
    component: Navbar,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof Navbar>;

const Template: ComponentStory<typeof Navbar> = (args) => <Navbar {...args} />;

export const Primary = Template.bind({});
Primary.args = {};
Primary.decorators = [
    //RouterDecorator,
    StoreDecorator({
        user: { authData: undefined}
    })
];

export const Authenticated = Template.bind({});
Authenticated.args = {};
Authenticated.decorators = [
    //RouterDecorator,
    StoreDecorator({
        user: { authData: {id: '1', username: 'user1'}}
    })
];
