import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Cinderella.) Resist +2 (Damage dealt to this character is reduced by 2.) THE SINGING SWORD Whenever you play a song, this character may challenge ready characters this turn.

export default class CinderellaStouthearted extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_ROF',
            internalName: 'cinderella_stouthearted',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THE SINGING SWORD] Whenever you play a song, this character may challenge ready characters this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isSong(),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
            })),
        });
    }
}
