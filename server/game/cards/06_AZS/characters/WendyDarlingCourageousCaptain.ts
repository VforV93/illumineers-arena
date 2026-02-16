import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) LOOK LIVELY, CREW! While you have another Pirate character in play, this character gets +1 <STRENGTH> and +1 <LORE>.

export default class WendyDarlingCourageousCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '108_AZS',
            internalName: 'wendy darling_courageous captain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LOOK LIVELY, CREW!] While you have another Pirate character in play, this character gets +1 <STRENGTH> and +1 <LORE>.',
            condition: (context) => context.source.owner.getPlayCharacters().some(
                (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate) && card.uuid !== context.source.uuid
            ),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
