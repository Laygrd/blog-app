import { ComponentStory, ComponentMeta } from '@storybook/react';
import { UserRole } from '@/entities/User/testing';

import Avatar from '@/shared/assets/tests/avatar_default.jpg';
import { StoreDecorator } from '@/shared/config/storybook/decorators/StoreDecorator';
import { AvatarDropdown } from './AvatarDropdown';


export default {
    title: 'features/AvatarDropdown/AvatarDropdown',
    component: AvatarDropdown,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
    decorators: [
        Story => <div style={{paddingInline: 600, paddingBlock: 100}}><Story /></div>
    ]
} as ComponentMeta<typeof AvatarDropdown>;

const Template: ComponentStory<typeof AvatarDropdown> = (args) => <AvatarDropdown { ...args } />;

export const PrimaryAdminRole = Template.bind({});
PrimaryAdminRole.args = {};
PrimaryAdminRole.decorators = [StoreDecorator({
    user: {
        authData: {
            id: '1',
            username: 'admin',
            roles: [UserRole.ADMIN],
            avatarUrl: Avatar
        }
    }
})];


export const PrimaryUserRole = Template.bind({});
PrimaryUserRole.args = {};
PrimaryUserRole.decorators = [StoreDecorator({
    user: {
        authData: {
            id: '1',
            username: 'admin',
            roles: [UserRole.USER],
            avatarUrl: Avatar
        }
    }
})];
