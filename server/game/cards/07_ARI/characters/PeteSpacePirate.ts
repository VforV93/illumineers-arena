import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, KeywordName, RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PeteSpacePirate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '114_ARI',
            internalName: 'pete_space pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[FRIGHTFUL SCHEME]',
            text: 'While this character is exerted, opposing characters can\'t exert to sing songs and your Pirate characters gain Resist +1.'
        });

        registrar.addConstantAbility({
            title: '[FRIGHTFUL SCHEME] While this character is exerted, your Pirate characters gain Resist +1.',
            hideFromPanel: true,
            condition: (context) => context.source.exerted === true,
            matchTarget: (card, context) => card.owner === context.source.owner && card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });
        registrar.addConstantAbility({
            title: '[FRIGHTFUL SCHEME] While this character is exerted, opposing characters can\'t exert to sing songs.',
            hideFromPanel: true,
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.Sing })
        });
    }
}
