import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NamaariSingleMindedRival extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '198_JAF',
            internalName: 'namaari_single-minded rival'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[STRATEGIC EDGE]',
            text: 'When you play this character and at the start of your turn, you may draw a card, then choose and discard a card.'
        });

        registrar.addWhenPlayedAbility({
            title: '[STRATEGIC EDGE] When you play this character, you may draw a card, then choose and discard a card.',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: {
                title: 'Choose and discard a card',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                    (context) => ({
                        target: context.player,
                        amount: 1
                    })
                )
            }
        });

        registrar.addTriggeredAbility({
            title: '[STRATEGIC EDGE] At the start of your turn, you may draw a card, then choose and discard a card.',
            hideFromPanel: true,
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: {
                title: 'Choose and discard a card',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                    (context) => ({
                        target: context.player,
                        amount: 1
                    })
                )
            }
        });

        registrar.addConstantAbility({
            title: '[EXTREME FOCUS] This character gets +1 <STRENGTH> for each card in your discard.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => ({
                strength: context.player.discard.length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}
