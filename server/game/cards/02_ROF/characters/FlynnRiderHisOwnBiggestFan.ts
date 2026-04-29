import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Flynn Rider.) Evasive (Only characters with Evasive can challenge this character.) ONE LAST, BIG SCORE This character gets -1 {L} for each card in your opponents' hands.

export default class FlynnRiderHisOwnBiggestFan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '82_ROF',
            internalName: 'flynn rider_his own biggest fan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ONE LAST, BIG SCORE] This character gets -1 <LORE> for each card in your opponents\' hands.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => ({
                strength: 0,
                willpower: 0,
                lore: -context.source.controller.opponent.hand.length,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
