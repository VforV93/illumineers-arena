import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Weird Things Are Happening\ At the start of your turn, you may put the top card of your deck into your discard. If its card type is: • character, this character gets +2 {S} this turn. • action or item, this character gets +2 {L} this turn. • location, banish chosen character.

export default class JackJackParrIncrediblePotential extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_WIL',
            internalName: 'jack-jack parr_incredible potential',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Weird Things Are Happening] At the start of your turn, you may put the top card of your deck into your discard. If its card type is:<ul><li>character, this character gets +2 <STRENGTH> this turn.</li><li>action or item, this character gets +2 <LORE> this turn.</li><li>location, banish chosen character.</li></ul>',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();

                return [
                    AbilityHelper.immediateEffects.discardFromDeck((ctx) => ({
                        target: ctx.player,
                        amount: 1,
                    })),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => !!topCard?.isCharacter(),
                        onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            target: context.source,
                            effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                        }),
                        onFalse: AbilityHelper.immediateEffects.conditional({
                            condition: () => !!(topCard?.isAction() || topCard?.isItem()),
                            onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                target: context.source,
                                effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
                            }),
                            onFalse: AbilityHelper.immediateEffects.conditional({
                                condition: () => !!topCard?.isLocation(),
                                onTrue: AbilityHelper.immediateEffects.selectCard({
                                    cardTypeFilter: CardType.Character,
                                    zoneFilter: ZoneName.Character,
                                    controller: WildcardRelativePlayer.Any,
                                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                                }),
                                onFalse: AbilityHelper.immediateEffects.noAction(),
                            }),
                        }),
                    }),
                ];
            }),
        });
    }
}
