import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DRAW THEM OUT Whenever this character quests, opposing damaged characters gain Reckless during their next turn. (They can't quest and must challenge if able.)
// flavor_text: The final part of the crown! Jafar will be pleased.

export default class BasilSecretInformer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '93_ARI',
            internalName: 'basil_secret informer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[DRAW THEM OUT] Whenever this character quests, opposing damaged characters gain Reckless during their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const damagedOpposingCharacters = context.player.opponent.getPlayCharacters({
                    arena: ZoneName.Character,
                    condition: (card) => card.isCharacter() && (card.damage ?? 0) > 0
                });

                return damagedOpposingCharacters.map((card) =>
                    AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn(() => ({
                        target: card,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                    }))
                );
            })
        });
    }
}
