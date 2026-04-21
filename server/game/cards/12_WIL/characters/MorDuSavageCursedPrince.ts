import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Ferocious Roar\ When you play this character, exert all your characters not named Mor'du. \Rooted by Fear\ Your characters not named Mor'du can't ready at the start of your turn.

export default class MorDuSavageCursedPrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '57_WIL',
            internalName: 'mor\'du_savage cursed prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Ferocious Roar] When you play this character, exert all your characters not named Mor\'du.',
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.player.getPlayCharacters({ condition: (c) => !c.hasName('Mor\'du') }),
            })),
        });

        registrar.addConstantAbility({
            title: '[Rooted by Fear] Your characters not named Mor\'du can\'t ready at the start of your turn.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && !card.hasName('Mor\'du'),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
        });
    }
}
