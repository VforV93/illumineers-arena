import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Fairy Godmother.) FORGET THE COACH, HERE'S A SWORD Whenever this character quests, your characters gain Challenger +3 and "When this character is banished in a challenge, return this card to your hand" this turn. (They get +3 while challenging.)

export default class FairyGodmotherMysticArmorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '41_ROF',
            internalName: 'fairy godmother_mystic armorer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FORGET THE COACH, HERE\'S A SWORD] Whenever this character quests, your characters gain Challenger +3 and "When this character is banished in a challenge, return this card to your hand" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: [
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                    AbilityHelper.ongoingEffects.gainAbility({
                        title: 'When this character is banished in a challenge, return this card to your hand.',
                        type: AbilityType.Triggered,
                        when: {
                            onCardBanished: (event, abilityContext) =>
                                event.card === abilityContext.source &&
                                event.defeatSource?.type === DefeatSourceType.Attack,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                    }),
                ],
            })),
        });
    }
}
