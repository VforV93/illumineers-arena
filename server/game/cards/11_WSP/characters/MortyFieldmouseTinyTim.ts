import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MortyFieldmouseTinyTim extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_WSP',
            internalName: 'morty fieldmouse_tiny tim',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HOLIDAY SPIRIT] Once during your turn, whenever you put a card under one of your other characters, put the top card of your deck facedown under this character.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onPutCardUnder: (event, context) => event.card.controller === context.source.controller && event.card !== context.source && event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({ target: context.source }))
        });

        registrar.addConstantAbility({
            title: '[HOLIDAY CHEER] This character gets +1 <LORE> for each card under him.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => ({
                strength: 0,
                willpower: 0,
                lore: card.numberOfCardsUnder(),
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}