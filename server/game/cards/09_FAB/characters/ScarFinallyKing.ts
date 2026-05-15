import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScarFinallyKing extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '175_FAB',
            internalName: 'scar_finally king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BE GRATEFUL] Your Ally characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Ally),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });

        registrar.addTriggeredAbility({
            title: '[STICK WITH ME] At the end of your turn, if this character is exerted, you may draw cards equal to the <STRENGTH> of chosen Ally character of yours. If you do, choose and discard 2 cards and banish that character.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.exerted,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.hasSomeSubtype(Subtype.Ally),
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const chosenAlly = context.target;
                    const drawAmount = chosenAlly?.getStrength() ?? 0;
                    return [
                        AbilityHelper.immediateEffects.draw((ctx) => ({
                            target: ctx.player,
                            amount: drawAmount,
                        })),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand({
                            amount: 2,
                            target: context.player,
                        }),
                        AbilityHelper.immediateEffects.defeat({
                            target: chosenAlly,
                        }),
                    ];
                }),
            },
        });
    }
}
