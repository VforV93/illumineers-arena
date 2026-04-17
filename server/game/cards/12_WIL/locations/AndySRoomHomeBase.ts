import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Andy's Favorite\ While you have only 1 character here, they get +2 {W} and +1 {L}.

export default class AndySRoomHomeBase extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '34_WIL',
            internalName: 'andy\'s room_home base',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Andy\'s Favorite] While you have only 1 character here, they get +2 <WILLPOWER> and +1 <LORE>.',
            condition: (context) => context.source.charactersIn.length === 1,
            matchTarget: (card, context) =>
                context.source.charactersIn.length === 1 &&
                context.source.charactersIn.includes(card as ICharacterCard),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 2,
                lore: 1,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
